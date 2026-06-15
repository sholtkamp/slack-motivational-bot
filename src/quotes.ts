interface ZenQuote {
  q: string; // quote text
  a: string; // author
}

export interface Quote {
  text: string;
  author: string;
}

export async function fetchRandomQuote(): Promise<Quote> {
  const response = await fetch("https://zenquotes.io/api/random");

  if (!response.ok) {
    throw new Error(
      `Failed to fetch quote: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as ZenQuote[];

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Unexpected response format from zenquotes.io");
  }

  return {
    text: data[0].q,
    author: data[0].a,
  };
}
