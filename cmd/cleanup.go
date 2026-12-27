package cmd

import (
	"fmt"
	"os"
	"os/exec"
	"runtime"

	"github.com/spf13/cobra"
)

var cleanupCmd = &cobra.Command{
	Use:   "cleanup",
	Short: "Clean up unnecessary files and packages",
	RunE: func(cmd *cobra.Command, args []string) error {
		fmt.Println("🧹 Cleaning up system...")

		switch runtime.GOOS {
		case "darwin":
			exec.Command("brew", "cleanup").Run()
		case "linux":
			exec.Command("sudo", "apt", "autoremove", "-y").Run()
			exec.Command("sudo", "apt", "clean").Run()
		case "windows":
			exec.Command("powershell", "choco", "cleanup", "all").Run()
		default:
			return fmt.Errorf("unsupported OS")
		}

		fmt.Println("✅ Cleanup completed!")
		return nil
	},
}

var clearFailedCmd = &cobra.Command{
	Use:   "clear-failed",
	Short: "Clear failed install log entries",
	RunE: func(cmd *cobra.Command, args []string) error {
		err := os.Remove("failed_installs.log")
		if err != nil && !os.IsNotExist(err) {
			return err
		}
		fmt.Println("🗑️  Cleared failed installs log.")
		return nil
	},
}

func init() {
	rootCmd.AddCommand(cleanupCmd)
	rootCmd.AddCommand(clearFailedCmd)
}