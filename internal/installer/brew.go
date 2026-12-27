package installer

// Brew implements Manager for Homebrew on macOS/Linux.
type Brew struct{}

func (Brew) Name() string                  { return "brew" }
func (Brew) InstallCommand(p string) []string { return []string{"brew", "install", p} }
func (Brew) CleanupCommand() []string      { return []string{"brew", "cleanup"} }
