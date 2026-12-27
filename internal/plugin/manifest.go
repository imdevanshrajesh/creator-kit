package plugin

type Plugin struct {
	Name        string            `yaml:"name"`
	Type        string            `yaml:"type"`
	Description string            `yaml:"description"`
	Install     map[string]string `yaml:"install"`
	Commands    map[string]string `yaml:"commands"`
}