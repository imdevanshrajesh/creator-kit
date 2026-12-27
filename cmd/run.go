package cmd

import (
	"fmt"
	"os/exec"
	"strings"

	"creatorkit-studio/internal/plugin"
	"creatorkit-studio/pkg/config"
	"github.com/spf13/cobra"
)

var runCmd = &cobra.Command{
	Use:   "run [plugin] [command]",
	Short: "Run a specific command from a plugin (e.g. 'creatorkit-studio run docker version')",
	Args:  cobra.MinimumNArgs(2),
	Run: func(cmd *cobra.Command, args []string) {
		pluginName := strings.ToLower(args[0])
		commandName := strings.ToLower(args[1])

		cfg := config.LoadConfig()
		plugins, err := plugin.LoadPlugins(cfg.PluginsDir)
		if err != nil {
			fmt.Println("Error loading plugins:", err)
			return
		}

		for _, p := range plugins {
			if strings.ToLower(p.Name) == pluginName {
				cmdStr, ok := p.Commands[commandName]
				if !ok || strings.TrimSpace(cmdStr) == "" {
					fmt.Printf("Command '%s' not found in plugin '%s'\n", commandName, p.Name)
					return
				}
				out, err := exec.Command("bash", "-c", cmdStr).CombinedOutput()
				fmt.Println(string(out))
				if err != nil {
					fmt.Println("Command failed:", err)
				}
				return
			}
		}
		fmt.Println("Plugin not found.")
	},
}

func init() {
	rootCmd.AddCommand(runCmd)
}
