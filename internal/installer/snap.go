package installer

// Snap implements Manager for Linux Snapcraft.
type Snap struct{}

func (Snap) Name() string                  { return "snap" }
func (Snap) InstallCommand(p string) []string { return []string{"sudo", "snap", "install", p} }
func (Snap) CleanupCommand() []string      { return []string{"sudo", "snap", "refresh"} }
