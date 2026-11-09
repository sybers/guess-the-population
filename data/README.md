# Data

Every playable year is built from the files in this folder by `pnpm data:build-year <year>...`. Files in `sources/` are extracts of upstream datasets, refreshed by `pnpm data:fetch` (downloads are pinned by sha256). The other files are reviewed tables that decide what the game shows; they were seeded from the sources once, then corrected by hand.

All dates are calendar days. Intervals include `from` and exclude `to`; a missing bound is open. A year is played as the world stood on 1 July, the reference date of the UN population estimates.

## Sources

| File                               | Source                                                                             | Licence         |
| ---------------------------------- | ---------------------------------------------------------------------------------- | --------------- |
| `sources/wpp2024-population.csv`   | UN World Population Prospects 2024, medium variant, 1 July                         | CC BY 3.0 IGO   |
| `sources/cshapes-index.csv`        | CShapes 2.0 (Schvitz et al. 2022), country periods; the GeoJSON stays in `.cache/` | CC BY-NC-SA 4.0 |
| `sources/ne-50m-countries.geojson` | Natural Earth 1:50m Admin 0 – Countries, v5.1.2                                    | Public domain   |
| `sources/gw-states.csv`            | Gleditsch & Ward independent states and microstates lists                          | —               |
| `sources/wikidata-flags.json`      | Wikidata flag statements (P41) and Wikimedia Commons file metadata                 | per file        |
| `sources/population-anchors.csv`   | Published counts for parts of countries WPP reports only as a whole                | see each row    |

## Tables

- **`playable.json`**: the sovereign states, each with its interval of sovereignty. Seeded from the Gleditsch-Ward lists (microstates included), plus the Vatican (1929-02-11) and Palestine (1988-11-15), which they omit. Abkhazia and South Ossetia are left out: neither the UN nor WPP counts them.
- **`cshapes-codes.json`**: the game code of each CShapes unit over time. Codes follow ISO 3166-1, and ISO 3166-3 for states that no longer exist, keeping ISO's continuity: West Germany is `DEU`, North Yemen `YEM`, South Vietnam `VNM`. Gleditsch-Ward follows legal continuity instead, so one CShapes code can map to several game codes (365 is `SUN`, then `RUS`). Territories with no ISO code get `X` and their CShapes code.
- **`names.json`**: the common English name of the time.
- **`flags.json`**: the national flag of each state over time, as Wikimedia Commons file names. Seeded from Wikidata, whose statements often lack dates or include civil, state and colour variants, then reviewed year by year. A change date comes from Wikidata or from the flag's adoption date; ten changes whose date we could not source start on the first 1 July the new flag is attested.
- **`successors.json`**: how to count a state whose territory WPP does not report as such.

## Populations

WPP 2024 reports every country within its present borders. A state of the time is counted as follows:

1. **Dissolved states** sum their successors: the Soviet Union is its 15 republics, Yugoslavia its 7 successors (3 from 1992), Czechoslovakia the Czech Republic and Slovakia.
2. **States that later lost territory** add it back while they held it: Pakistan with Bangladesh until 1971, Ethiopia with Eritrea from 1952 to 1993, Sudan with South Sudan until 2011, Malaysia with Singapore from 1963 to 1965.
3. **States WPP only reports unified** are split with an anchored share. For each published count in `population-anchors.csv`, the share is that count divided by the WPP total of the unified country the same year. Between anchors the share is interpolated linearly; outside them it is held. The part gets that share of the WPP total, and its counterpart gets the rest:
   - East Germany: Destatis average population, every five years; West Germany gets the rest.
   - South Yemen: the 1973 and 1988 censuses; North Yemen gets the rest.
   - North Vietnam: Barbieri (1995) for 1955 and 1974; South Vietnam gets the rest.
   - Tibet in 1950: about one million (Goldstein 1989); China gets the rest.
   - Malaya in 1960: the 1957 census; Sabah and Sarawak were then British colonies.

Territory that CShapes draws inside a state but that was occupied or disputed rather than held de jure is not added: the West Bank and Gaza for Israel, Western Sahara for Morocco, East Timor for Indonesia. Hong Kong and Macao stay out of China, as in WPP. Smaller mismatches between a historical border and today's units are accepted.

## Maps

Years up to 2010 draw CShapes 2.0 on 1 July. Natural Earth fills in what CShapes leaves out: playable states it does not draw (microstates, Palestine) and land it leaves empty (Greenland, Antarctica), drawn as territories that are not playable. From 2015, years draw Natural Earth: CShapes ends in 2019, and no state has appeared or vanished since July 2011. Both are simplified with the same 10 km tolerance, keeping every shape.
