package system

import (
	"bufio"
	"fmt"
	"os/exec"
	"runtime"
	"strings"
	"time"
)

var spinnerChars = []rune{'|', '/', '-', '\\'}

func RunCommand(cmdStr string) error {
	var c *exec.Cmd
	if runtime.GOOS == "windows" {
		c = exec.Command("powershell", "-Command", cmdStr)
	} else {
		c = exec.Command("bash", "-c", cmdStr)
	}

	stdout, err := c.StdoutPipe()
	if err != nil {
		return fmt.Errorf("failed to get stdout: %v", err)
	}
	stderr, err := c.StderrPipe()
	if err != nil {
		return fmt.Errorf("failed to get stderr: %v", err)
	}

	if err := c.Start(); err != nil {
		return fmt.Errorf("command start failed: %v", err)
	}

	start := time.Now()
	done := make(chan bool)

	// Spinner and ETA estimation
	go func() {
		spinnerIndex := 0
		for {
			select {
			case <-done:
				return
			default:
				elapsed := time.Since(start).Seconds()
				eta := estimateETA(elapsed)
				fmt.Printf("\r%c Installing... Elapsed: %.1fs | Est. Total: ~%.0fs", spinnerChars[spinnerIndex], elapsed, eta)
				spinnerIndex = (spinnerIndex + 1) % len(spinnerChars)
				time.Sleep(150 * time.Millisecond)
			}
		}
	}()

	// Stream command output live
	go streamOutput(stdout)
	go streamOutput(stderr)

	err = c.Wait()
	done <- true
	fmt.Print("\r") // clear spinner line

	if err != nil {
		return fmt.Errorf("command failed: %v", err)
	}

	fmt.Println("✅ Installation complete.")
	return nil
}

func streamOutput(pipe interface{}) {
	switch p := pipe.(type) {
	case *bufio.Reader:
		for {
			line, err := p.ReadString('\n')
			if err != nil {
				break
			}
			fmt.Print(line)
		}
	default:
		scanner := bufio.NewScanner(p.(interface{ Read([]byte) (int, error) }))
		for scanner.Scan() {
			line := scanner.Text()
			if !strings.Contains(line, "progress") {
				fmt.Printf("\r🔧 %s\n", line)
			}
		}
	}
}

// Basic ETA heuristic — this is intentionally rough.
// We can refine later by learning average install durations per package.
func estimateETA(elapsed float64) float64 {
	if elapsed < 5 {
		return 15
	} else if elapsed < 15 {
		return 25
	}
	return elapsed * 1.2 // adaptive
}