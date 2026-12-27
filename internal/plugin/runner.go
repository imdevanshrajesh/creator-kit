package plugin

import (
	"fmt"
	"os/exec"
)

func RunCommand(cmdStr string) {
	out, err := exec.Command("bash", "-c", cmdStr).CombinedOutput()
	fmt.Println(string(out))
	if err != nil {
		fmt.Println("Command failed:", err)
	}
}