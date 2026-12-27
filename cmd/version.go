package cmd

import (
	"fmt"

	"github.com/spf13/cobra"
)

var versionCmd = &cobra.Command{
	Use:   "version",
	Short: "Show CreatorKit Studio tool manager version info",
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("CreatorKit Studio Tool Manager v2.0.0 — Cross-platform plugin & installer CLI")
	},
}

func init() {
	rootCmd.AddCommand(versionCmd)
}
