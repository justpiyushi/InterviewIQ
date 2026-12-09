import puppeteer from "puppeteer";

export async function generatePdfFromHtml(html, options = {}) {
  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    return await page.pdf({
      format: "A4",
      margin: {
        top: "20mm",
        bottom: "20mm",
        left: "15mm",
        right: "15mm",
      },
      ...options,
    });
  } finally {
    await browser.close();
  }
}
