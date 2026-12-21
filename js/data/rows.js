// Reads every row of a long list. The database hands back at most 1,000 rows at a time, so totals
// (stars earned, best scores) would quietly stop growing once a child had more than that.
const PAGE = 1000;

// make() builds the query afresh for each page. The table must have an id column (sessions,
// star_transactions). Throws if any page cannot be read.
export async function allRows(make) {
  const rows = [];
  for (;;) {
    const { data, error } = await make().order('id').range(rows.length, rows.length + PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}
