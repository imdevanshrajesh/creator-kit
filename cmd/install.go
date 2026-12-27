package cmd

import (
	"bufio"
	"fmt"
	"os"
	"os/exec"
	"runtime"
	"strings"
	"time"

	"github.com/schollz/progressbar/v3"
	"github.com/spf13/cobra"
)

var (
	appsToInstall string
)

// installCmd handles app installations
var installCmd = &cobra.Command{
	Use:   "install",
	Short: "Install apps or tools via platform package managers",
	RunE: func(cmd *cobra.Command, args []string) error {
		if appsToInstall == "" {
			return fmt.Errorf("no app specified. Use --apps <name1,name2,...>")
		}

		appList := strings.Split(appsToInstall, ",")
		for _, app := range appList {
			app = strings.TrimSpace(app)
			fmt.Printf("\n🔧 Installing %s...\n", app)
			if err := installApp(app); err != nil {
				fmt.Printf("❌ Failed to install %s: %v\n", app, err)
				logFailedInstall(app)
			} else {
				fmt.Printf("✅ Successfully installed %s\n", app)
			}
		}
		return nil
	},
}

func init() {
	installCmd.Flags().StringVarP(&appsToInstall, "apps", "a", "", "Comma-separated list of apps to install")
	rootCmd.AddCommand(installCmd)
}

// installApp detects OS and runs the proper command
func installApp(app string) error {
	osType := runtime.GOOS
	var cmd *exec.Cmd

	switch osType {
	case "darwin":
		cmd = exec.Command("brew", "install", app)
	case "linux":
		if _, err := exec.LookPath("apt"); err == nil {
			cmd = exec.Command("sudo", "apt", "install", "-y", app)
		} else if _, err := exec.LookPath("dnf"); err == nil {
			cmd = exec.Command("sudo", "dnf", "install", "-y", app)
		} else if _, err := exec.LookPath("pacman"); err == nil {
			cmd = exec.Command("sudo", "pacman", "-S", "--noconfirm", app)
		} else {
			return fmt.Errorf("no supported package manager found")
		}
	case "windows":
		cmd = exec.Command("powershell", "choco", "install", app, "-y")
	default:
		return fmt.Errorf("unsupported OS: %s", osType)
	}

	start := time.Now()
	bar := progressbar.NewOptions(100, progressbar.OptionSetDescription(fmt.Sprintf("Installing %s", app)))

	// Run installation command and read output
	stdout, _ := cmd.StdoutPipe()
	stderr, _ := cmd.StderrPipe()
	if err := cmd.Start(); err != nil {
		return err
	}

	scanner := bufio.NewScanner(stdout)
	go func() {
		for scanner.Scan() {
			bar.Add(2)
			time.Sleep(200 * time.Millisecond)
		}
	}()

	errScanner := bufio.NewScanner(stderr)
	for errScanner.Scan() {
		line := errScanner.Text()
		if strings.Contains(strings.ToLower(line), "error") {
			fmt.Printf("\n⚠️  %s\n", line)
		}
	}

	cmd.Wait()
	bar.Finish()
	fmt.Printf("⏱️  Took %v\n", time.Since(start))
	return nil
}

func logFailedInstall(app string) {
	f, _ := os.OpenFile("failed_installs.log", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0644)
	defer f.Close()
	f.WriteString(app + "\n")
}