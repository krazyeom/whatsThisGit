const fs = require("fs");
const path = require("path");

// 로컬 .env.local 파일에서 PORT 환경변수를 동적으로 안전하게 로드합니다.
let port = process.env.PORT || "3000";
const envPath = path.resolve(__dirname, ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  const match = envContent.match(/^PORT\s*=\s*(\d+)/m);
  if (match && match[1]) {
    port = match[1];
  }
}

module.exports = {
  apps: [
    {
      name: "whats-this-git",
      script: "node_modules/next/dist/bin/next",
      args: `start -p ${port}`,
      cwd: "./",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: port,
      },
    },
  ],
};
