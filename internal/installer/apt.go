package installer

// Apt implements Manager for Debian/Ubuntu APT.
type Apt struct{}

func (Apt) Name() string                  { return "apt" }
func (Apt) InstallCommand(p string) []string { return []string{"sudo", "apt", "install", "-y", p} }
func (Apt) CleanupCommand() []string      { return []string{"sudo", "apt", "autoremove", "-y"} }
