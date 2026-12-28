// The only inputs are non-personal filters and a bundled, immutable CBP snapshot.
const source = {
  dataset: "U.S. Census Bureau, County Business Patterns, state files",
  year: 2023,
  classification: "2017 NAICS",
  url: "https://www.census.gov/data/datasets/2023/econ/cbp/2023-cbp.html",
};

// Indices in a published state row. Column 0 is the reported total, which
// can be available even when individual size classes are withheld.
const columns = {
  all: [0],
  "under-20": [1, 2, 3],
  "20-99": [4, 5],
  "100-499": [6, 7],
  "500+": [8, 9],
};
const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};
const maxMarkets = 10;
const maxIndustries = 20;

export const tools = [
  {
    name: "browse_us_industries",
    title: "Check US industry codes",
    description: "Look up 2017 NAICS labels by numeric prefix in the 2023 Census employer snapshot. Narrow broad results using nextPrefixes before comparing markets. Send only digits.",
    inputSchema: {
      type: "object",
      properties: {
        prefix: { type: "string", pattern: "^[0-9]{2,6}$", description: "Two to six NAICS digits, e.g. 5412." },
      },
      required: ["prefix"],
      additionalProperties: false,
    },
    annotations,
  },
  {
    name: "compare_us_markets",
    title: "Compare US markets by state",
    description: "Rank US states and DC by reported employer locations in one 2017 NAICS industry and location size band, using 2023 County Business Patterns. Missing counts remain unknown. This historical snapshot cannot identify companies, leads or demand.",
    inputSchema: {
      type: "object",
      properties: {
        naics: { type: "string", pattern: "^[0-9]{6}$", description: "Six digits from browse_us_industries." },
        size: { type: "string", enum: Object.keys(columns), description: "Employees per location. Use all for all sizes." },
        states: {
          type: "array", items: { type: "string", pattern: "^[A-Z]{2}$" },
          minItems: 1, maxItems: maxMarkets, uniqueItems: true,
          description: "US postal codes, e.g. CA and TX. Omit for the top ten with known counts across the 50 states and DC.",
        },
      },
      required: ["naics", "size"],
      additionalProperties: false,
    },
    annotations,
  },
];

// Index labels once per immutable snapshot. The index contains no request data.
const indexes = new WeakMap();
function browse(prefix, industries) {
  let index = indexes.get(industries);
  if (!index) {
    index = new Map();
    for (const code of Object.keys(industries).sort()) {
      for (let length = 2; length <= 6; length++) {
        const key = code.slice(0, length);
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(code);
      }
    }
    indexes.set(industries, index);
  }
  const matches = index.get(prefix) ?? [];
  const truncated = matches.length > maxIndustries;
  // Skip redundant levels, e.g. all codes under 54 also start with 541.
  let branch = prefix.length;
  while (truncated && matches[0][branch] === matches.at(-1)[branch]) branch++;
  return {
    source,
    prefix,
    totalMatches: matches.length,
    truncated,
    nextPrefixes: truncated ? [...new Set(matches.map(code => code.slice(0, branch + 1)))] : [],
    industries: matches.slice(0, maxIndustries).map(naics => ({ naics, label: industries[naics][0] })),
    coverage: "Only industries in this snapshot appear. A missing code does not establish zero activity.",
  };
}

function sumBand(row, band) {
  let count = 0;
  for (const index of band) {
    const value = row?.[index];
    if (!Number.isSafeInteger(value) || value < 0) return null;
    count += value;
  }
  return count;
}

function compare({ naics, size, states }, data) {
  const [label, rows] = data.industries[naics];
  const all = data.states.map((state, index) => ({
    state, establishments: sumBand(rows[index], columns[size]),
  }));
  const known = all.filter(row => row.establishments !== null);
  const subtotal = known.reduce((sum, row) => sum + row.establishments, 0);
  const selected = states ? all.filter(row => states.includes(row.state)) : known;
  const incomplete = states ? selected.some(row => row.establishments === null) : known.length < all.length;
  selected.sort((a, b) => (b.establishments ?? -1) - (a.establishments ?? -1)
    || (a.state < b.state ? -1 : a.state > b.state ? 1 : 0));
  return {
    source, naics, label, size,
    scope: states ? "Requested states" : "Top ten with known counts across the 50 states and DC",
    markets: selected.slice(0, maxMarkets).map(row => ({
      ...row,
      shareOfKnownPercent: row.establishments === null || subtotal === 0
        ? null : Number((100 * row.establishments / subtotal).toFixed(2)),
    })),
    coverage: {
      knownEstablishments: known.length ? subtotal : null,
      knownStates: known.length,
      totalStates: all.length,
      denominator: "Sum of known counts across the 50 states and DC for this industry and size, regardless of filter. Missing data can inflate shares.",
    },
    caveats: [
      "Historical employer locations. One company may operate several. Counts do not measure prospects or buying intent.",
      "Size refers to employment at each location in mid-March. Under 20 includes locations with payroll only in other periods.",
      known.length ? "A missing row or unavailable component makes the whole band unknown (null). Zero is a reported count."
        : "No state or DC has a complete published count for this band. The subtotal is unknown.",
      ...(size !== "all" && incomplete
        ? ["Try size all separately for broader context. All-size totals cannot estimate a missing size band."] : []),
    ],
  };
}

export class FilterError extends Error {}

export function callTool(name, args, data) {
  const tool = tools.find(item => item.name === name);
  if (!tool) throw new FilterError("Unknown tool.");
  const { properties, required } = tool.inputSchema;
  if (!args || typeof args !== "object" || Array.isArray(args)
      || Object.keys(args).some(key => !Object.hasOwn(properties, key))
      || required.some(key => !Object.hasOwn(args, key))) {
    throw new FilterError("Provide only the specified filters and include all required fields.");
  }
  if (name === "browse_us_industries") {
    if (typeof args.prefix !== "string" || !/^[0-9]{2,6}$/.test(args.prefix)) {
      throw new FilterError("Provide a string of two to six NAICS digits.");
    }
    return browse(args.prefix, data.industries);
  }
  const { naics, size, states } = args;
  if (typeof naics !== "string" || !/^[0-9]{6}$/.test(naics) || !Object.hasOwn(data.industries, naics)) {
    throw new FilterError("Use a six-digit 2017 NAICS code available from browse_us_industries.");
  }
  if (typeof size !== "string" || !Object.hasOwn(columns, size)) {
    throw new FilterError("Choose all, under-20, 20-99, 100-499 or 500+.");
  }
  if (Object.hasOwn(args, "states") &&
      (!Array.isArray(states) || states.length < 1 || states.length > maxMarkets
      || new Set(states).size !== states.length || !states.every(state => data.states.includes(state)))) {
    throw new FilterError("Use 1 to 10 distinct uppercase state or DC codes, or omit states.");
  }
  return compare(args, data);
}
