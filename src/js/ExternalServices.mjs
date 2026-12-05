
const baseURL = import.meta.env.VITE_SERVER_URL.replace(/\/+$/, '') + '/';

async function convertToJson(response) {
  let jsonResponse;

  try {
    jsonResponse = await response.json();
  } catch {
    throw new Error(`Invalid server response: ${response.status}`);
  }

  if (response.ok) {
    return jsonResponse;
  }

  throw {
    name: 'servicesError',
    message: jsonResponse
  };
}

export default class ExternalServices {
  async getData(category) {
    const response = await fetch(
      `${baseURL}products/search/${category}`
    );

    const data = await convertToJson(response);

    return data.Result;
  }

  async findProductById(id) {
    const response = await fetch(
      `${baseURL}product/${encodeURIComponent(id)}`
    );

    const data = await convertToJson(response);

    return data.Result;
  }

  async checkout(payload) {
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    };

    const response = await fetch(
      `${baseURL}checkout`,
      options
    );

    return convertToJson(response);
  }
}
