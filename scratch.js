const url = "https://news.google.com/rss/articles/CBMiRGh0dHBzOi8vd3d3LmFhLmNvbS50ci90ci9zYWdsaWsvdHVya2l5ZWRlLWlsa2xlcmUtaW16YS1hdGFuLi4uLzMwNDU2NzjSAQA?oc=5";

async function test() {
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    const data = await response.json();
    console.log(data.contents.substring(0, 500)); // Print first 500 chars to see what it is
}
test();
