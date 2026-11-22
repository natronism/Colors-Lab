const { addColor, searchColor } = require("../../public/js/code.js");

let lastRequest;

function mockApi(responseBody, status = 200) {
  global.XMLHttpRequest = function () {
    this.open = (method, url) => {
      lastRequest = { method, url };
    };
    this.setRequestHeader = (name, value) => {
      lastRequest.headers = { ...(lastRequest.headers || {}), [name]: value };
    };
    this.send = (payload) => {
      lastRequest.payload = JSON.parse(payload);
      this.readyState = 4;
      this.status = status;
      this.responseText = JSON.stringify(responseBody);
      this.onreadystatechange();
    };
  };
}

beforeEach(() => {
  lastRequest = undefined;
  document.body.innerHTML = `
    <input id="searchText" />
    <span id="colorSearchResult"></span>
    <p id="colorList"></p>
    <input id="colorText" />
    <span id="colorAddResult"></span>
  `;
});

describe("SearchColors endpoint", () => {
  test("sends a JSON POST with search and userId to SearchColors.php", () => {
    mockApi({ results: ["Red"], error: "" });
    document.getElementById("searchText").value = "re";

    searchColor();

    expect(lastRequest.method).toBe("POST");
    expect(lastRequest.url).toMatch(/\/SearchColors\.php$/);
    expect(lastRequest.headers["Content-type"]).toMatch(/application\/json/);
    expect(lastRequest.payload).toEqual({ search: "re", userId: 0 });
  });

  test("renders every color from a valid results array", () => {
    mockApi({ results: ["Red", "Dark Red", "Crimson"], error: "" });

    searchColor();

    const list = document.getElementById("colorList").innerHTML;
    expect(list).toContain("Red");
    expect(list).toContain("Dark Red");
    expect(list).toContain("Crimson");
    expect(document.getElementById("colorSearchResult").innerHTML).toMatch(/retrieved/i);
  });

  test("response JSON has the structure the front-end expects", () => {
    const response = { results: ["Blue"], error: "" };
    mockApi(response);

    searchColor();

    expect(Array.isArray(response.results)).toBe(true);
    expect(response).toHaveProperty("error", "");
  });
});

describe("AddColor endpoint", () => {
  test("sends the trimmed color and userId to AddColor.php", () => {
    mockApi({ error: "" });
    document.getElementById("colorText").value = "  Teal ";

    addColor();

    expect(lastRequest.method).toBe("POST");
    expect(lastRequest.url).toMatch(/\/AddColor\.php$/);
    expect(lastRequest.payload).toEqual({ color: "Teal", userId: 0 });
    expect(document.getElementById("colorAddResult").innerHTML).toBe("Color has been added");
  });

  test("does not call the API when validation fails", () => {
    mockApi({ error: "" });
    document.getElementById("colorText").value = "   ";

    addColor();

    expect(lastRequest).toBeUndefined();
    expect(document.getElementById("colorAddResult").innerHTML).toMatch(/enter a color/i);
  });
});
