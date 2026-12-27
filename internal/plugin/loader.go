package plugin

import (
	"os"
	"path/filepath"
	"gopkg.in/yaml.v3"
)

func LoadPlugins(dir string) ([]Plugin, error) {
	files, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	var plugins []Plugin
	for _, f := range files {
		if filepath.Ext(f.Name()) == ".yaml" {
			data, err := os.ReadFile(filepath.Join(dir, f.Name()))
			if err != nil {
				continue
			}
			var p Plugin
			if err := yaml.Unmarshal(data, &p); err == nil {
				plugins = append(plugins, p)
			}
		}
	}
	return plugins, nil
}