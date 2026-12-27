package cmd

import (
	"fmt"

	"creatorkit-studio/internal/plugin"
	"creatorkit-studio/pkg/config"
	"github.com/spf13/cobra"
)

var listCmd = &cobra.Command{
	Use:   "list",
	Short: "List all available CreatorKit Studio tool plugins",
	Run: func(cmd *cobra.Command, args []string) {
		cfg := config.LoadConfig()
		plugins, err := plugin.LoadPlugins(cfg.PluginsDir)
		if err != nil {
			fmt.Println("Error:", err)
			return
		}
		fmt.Println("Available CreatorKit Studio Plugins:")
		for _, p := range plugins {
			fmt.Printf("- %s [%s]: %s\n", p.Name, p.Type, p.Description)
		}
	},
}

func init() {
	rootCmd.AddCommand(listCmd)
}
