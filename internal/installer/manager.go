package installer

import (
	"fmt"
	"runtime"
)

// Manager defines a cross-platform OS package manager backend.
type Manager interface {
	Name() string
	InstallCommand(pkg string) []string
	CleanupCommand() []string
}

// Detect returns the default Manager for the current operating system.
func Detect() (Manager, error) {
	switch runtime.GOOS {
	case "darwin":
		return Brew{}, nil
	case "linux":
		return Apt{}, nil
	case "windows":
		return Winget{}, nil
	default:
		return nil, fmt.Errorf("unsupported operating system: %s", runtime.GOOS)
	}
}
