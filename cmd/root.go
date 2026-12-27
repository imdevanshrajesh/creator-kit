package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "creatorkit-studio",
	Short: "CreatorKit Studio — Universal Tool & Plugin Manager",
	Long:  "CreatorKit Studio's cross-platform Go CLI for managing system tool plugins, package installations, and runtime utilities.",
}

func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}
