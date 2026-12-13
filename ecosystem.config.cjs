module.exports = {
  apps: [
    {
      name: "whats-this-git",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 38291",
      cwd: "./",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 38291,
      },
    },
  ],
};
