package installer

// Winget implements Manager for Windows Package Manager (winget).
type Winget struct{}

func (Winget) Name() string                  { return "winget" }
func (Winget) InstallCommand(p string) []string { return []string{"winget", "install", "-e", "--id", p} }
func (Winget) CleanupCommand() []string      { return []string{"winget", "source", "update"} }
