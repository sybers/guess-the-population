import fs from 'fs/promises';
import path from 'path';
import url from 'url';
import fetch from 'node-fetch';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

const COUNTRY_JSON_GIT_BASE_URL
  = 'https://raw.githubusercontent.com/samayo/country-json/master/src';
const COUNTRY_BY_ABBREVIATION_FILE_URL = `${COUNTRY_JSON_GIT_BASE_URL}/country-by-abbreviation.json`;
const COUNTRY_BY_POPULATION_FILE_URL = `${COUNTRY_JSON_GIT_BASE_URL}/country-by-population.json`;
const COUNTRY_BY_FLAG_FILE_URL = `${COUNTRY_JSON_GIT_BASE_URL}/country-by-flag.json`;

async function base64SVGImageToFile(code, source) {
  try {
    const fileName = path.join(__dirname, 'export', 'flags', `${code}.svg`);
    const base64Data = source.replace(/^data:([A-Za-z-+\/]+);base64,/, '');
    const binaryData = Buffer.from(base64Data, 'base64');
    await fs.writeFile(fileName, binaryData, { flag: 'w', encoding: 'binary' });

    return path.relative(path.join(__dirname, 'export'), fileName);
  }
  catch (e) {
    console.error('Unable to write base64 image file to disk', e);

    return null;
  }
}

async function exportCountriesJSON(countries) {
  await fs.writeFile(
    path.join(__dirname, 'export', 'countries.json'),
    JSON.stringify(countries, null, 2),
    { flag: 'w' },
  );
}

async function main() {
  fs.mkdir(path.join(__dirname, 'export', 'flags'), { recursive: true });

  const countryByAbbreviation = await fetch(
    COUNTRY_BY_ABBREVIATION_FILE_URL,
  ).then(response => response.json());

  const countryByPopulation = await fetch(COUNTRY_BY_POPULATION_FILE_URL).then(
    response => response.json(),
  );

  const countryByFlag = await fetch(COUNTRY_BY_FLAG_FILE_URL).then(response =>
    response.json(),
  );

  const countries = {};

  for (const entry of countryByAbbreviation) {
    const abbreviation = entry.abbreviation.toLowerCase();
    const matchingPopulation = countryByPopulation.find(
      ({ country }) => entry.country === country,
    );
    const matchingFlag = countryByFlag.find(
      ({ country }) => entry.country === country,
    );
    if (!matchingFlag?.flag_base64 || !matchingPopulation)
      continue;

    // filter out countries with small populations
    if (matchingPopulation.population < 100_000)
      continue;

    const fileName = await base64SVGImageToFile(
      abbreviation,
      matchingFlag.flag_base64,
    );

    countries[abbreviation] = {
      name: entry.country,
      code: abbreviation,
      population: matchingPopulation.population,
      flag: fileName,
    };
  }

  exportCountriesJSON(countries);
}
main();
