package config

import (
	"os"
	"gopkg.in/yaml.v3"
)

type Config struct {
	PluginsDir string `yaml:"plugins_dir"`
}

func LoadConfig() Config {
	data, err := os.ReadFile("pkg/config/defaults.yaml")
	if err != nil {
		return Config{PluginsDir: "plugins"}
	}
	var cfg Config
	yaml.Unmarshal(data, &cfg)
	return cfg
}