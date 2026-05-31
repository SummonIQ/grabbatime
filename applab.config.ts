export default {
  name: "GrabbaTime",
  description: "No AppLab configuration found",
  type: "single-app",
  apps: [
    {
      description: "",
      dev: {
        command: "bun dev",
        port: 10070
      },
      name: "grabbatime",
      path: ".",
      type: "web-app"
    }
  ]
};
