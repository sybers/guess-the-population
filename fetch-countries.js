import fs from 'fs/promises';
import path from 'path';
import url from 'url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

const EXPORT_BASE_PATH = path.join(__dirname, 'export');

const MINIMUM_COUNTRY_POPULATION = 500_000;

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  }
  catch (e) {
    return false;
  }
}

async function downloadFile(sourceUrl, { to }) {
  try {
    if (await fileExists(to)) {
      console.log(`Skipping file download, file already exists. "${to}"`);
      return path.relative(EXPORT_BASE_PATH, to);
    }

    const fileContents = await fetch(sourceUrl).then(res => res.text());
    await fs.writeFile(to, fileContents, { encoding: 'utf-8' });

    return path.relative(EXPORT_BASE_PATH, to);
  }
  catch (e) {
    console.error(`Unable to download flag "${to}" image file to disk`, e);

    return null;
  }
}

async function exportCountriesJSON(countries) {
  await fs.writeFile(
    path.join(EXPORT_BASE_PATH, 'countries.json'),
    JSON.stringify(countries, null, 2),
  );
}

async function main() {
  fs.mkdir(path.join(EXPORT_BASE_PATH, 'flags'), { recursive: true });

  const countriesFileContents = await fs.readFile(path.join(__dirname, 'countriesV3.json'));

  const rawCountries = JSON.parse(countriesFileContents);

  const countries = {};

  for (const country of rawCountries) {
    if (country.population <= MINIMUM_COUNTRY_POPULATION)
      continue;

    const [lat, lon] = country.latlng;

    countries[country.cca3] = {
      name: country.name.common,
      code: country.cca3,
      population: country.population,
      flag: {
        svg: await downloadFile(country.flags[0], { to: path.join(EXPORT_BASE_PATH, 'flags', `${country.cca3}.svg`) }),
        emoji: country.flag,
      },
      maps: country.maps,
      coordinates: { lat, lon },
    };
  }

  exportCountriesJSON(countries);
}
main();
