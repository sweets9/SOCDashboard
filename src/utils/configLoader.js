const fs = require('fs');
const path = require('path');

class ConfigLoader {
  constructor(configDir = path.join(__dirname, '../../config')) {
    this.configDir = configDir;
    this.configs = {};
  }

  load(configName) {
    if (this.configs[configName]) {
      return this.configs[configName];
    }

    const configPath = path.join(this.configDir, `${configName}.json`);

    if (!fs.existsSync(configPath)) {
      console.warn(`Config file not found: ${configPath}`);
      return null;
    }

    try {
      const configContent = fs.readFileSync(configPath, 'utf8');
      this.configs[configName] = JSON.parse(configContent);
      return this.configs[configName];
    } catch (error) {
      console.error(`Error loading config ${configName}:`, error.message);
      return null;
    }
  }

  save(configName, data) {
    const configPath = path.join(this.configDir, `${configName}.json`);

    try {
      fs.writeFileSync(configPath, JSON.stringify(data, null, 2), 'utf8');
      this.configs[configName] = data;
      return true;
    } catch (error) {
      console.error(`Error saving config ${configName}:`, error.message);
      return false;
    }
  }

  reload(configName) {
    delete this.configs[configName];
    return this.load(configName);
  }

  get(configName) {
    return this.configs[configName] || this.load(configName);
  }
}

module.exports = new ConfigLoader();
