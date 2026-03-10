require("dotenv").config();
const axios = require("axios");
const fs = require("fs");

// Fetch trending tokens
async function getTrendingTokens() {
  const url = "https://api.dexscreener.com/latest/dex/search?q=sol";
  const response = await axios.get(url);

  return response.data.pairs.slice(0,5).map(p => ({
    name: p.baseToken.name,
    symbol: p.baseToken.symbol,
    price: p.priceUsd,
    volume: p.volume.h24
  }));
}

// Hugging Face AI analysis
async function analyzeMarket(tokens) {
  const prompt = `
You are a crypto market analyst AI.
Analyze these tokens and identify which one has the strongest momentum.
Data: ${JSON.stringify(tokens,null,2)}
Provide short alpha insights.
`;

  try {
    const response = await axios.post(
  "https://api-inference.huggingface.co/models/TheBloke/vicuna-7B-1.1-HF",
  { inputs: prompt },
  {
    headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` },
    timeout: 60000 // 60 seconds
  }
);
    if(response.data.error) return "AI error: " + response.data.error;
    return response.data[0].generated_text || response.data[0].text || "No response";

  } catch(err) {
    return "AI request failed: " + err.message;
  }
}

// Main agent
async function runAgent() {
  console.log("🚀 AlphaScout scanning crypto market...\n");

  const tokens = await getTrendingTokens();

  console.log("📊 Token Scan Results:\n");
  tokens.forEach(t => {
    console.log(`Token: ${t.name} (${t.symbol})`);
    console.log(`Price: $${t.price}`);
    console.log(`24h Volume: ${t.volume}`);
    if (t.volume > 1000000) console.log("🔥 Alpha Signal: High trading volume detected!");
    console.log("------------------------");
  });

  const analysis = await analyzeMarket(tokens);

  console.log("\n🧠 AI Market Insight:");
  console.log(analysis);

  // Save AI analysis to a report file
  fs.writeFileSync(`report-${Date.now()}.txt`, analysis);
}

runAgent();
