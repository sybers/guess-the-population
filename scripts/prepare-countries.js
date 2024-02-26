import fs from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

import _ from 'lodash/fp.js';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

const ASSETS_BASE_PATH = path.join(__dirname, '..', 'src', 'assets',);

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
      return path.relative(ASSETS_BASE_PATH, to);
    }

    const fileContents = await fetch(sourceUrl).then(res => res.text());
    await fs.writeFile(to, fileContents, { encoding: 'utf-8' });

    return path.relative(ASSETS_BASE_PATH, to);
  }
  catch (e) {
    console.error(`Unable to download flag "${to}" image file to disk`, e);

    return null;
  }
}

async function main() {
  fs.mkdir(path.join(ASSETS_BASE_PATH, 'flags'), { recursive: true });

  const countriesData = await fs.readFile(path.join(__dirname, '..', 'data', 'countriesV3.json')).then(JSON.parse);
  const countriesGeoData = await fs.readFile(path.join(__dirname, '..', 'data', 'countries.geojson')).then(JSON.parse);

  const groupedCountriesGeo = _.flow(
    _.map(country => ({
      ...country,
      properties: _.flow(
        _.mapValues(property => property !== '-99' ? property : undefined),
      )(country.properties),
    })),
    _.groupBy(({ properties }) => properties.ISO_A3 ?? properties.WB_A3 ?? properties.SU_A3),
    _.mapValues(_.flow(_.head)),
  )(countriesGeoData.features);

  const countries = await countriesData.reduce(async (acc, country) => {
    const geoData = groupedCountriesGeo[country.cca3];
    if (!geoData)
      return acc;

    const { type, bbox, geometry } = geoData;

    const [lat, lon] = country.latlng;

    return {
      ...(await acc),
      [country.cca3]: {
        name: country.name.common,
        code: country.cca3,
        population: country.population,
        flag: {
          svg: await downloadFile(country.flags[0], { to: path.join(ASSETS_BASE_PATH, 'flags', `${country.cca3}.svg`) }),
          emoji: country.flag,
        },
        maps: country.maps,
        coordinates: { lat, lon },
        geo: {
          type,
          bbox,
          geometry,
        },
      },
    };
  }, Promise.resolve({}));

  await fs.writeFile(
    path.join(ASSETS_BASE_PATH, 'countries.json'),
    JSON.stringify(countries, null, 2) + '\n',
  );
}
main();
