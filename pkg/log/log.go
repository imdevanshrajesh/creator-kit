package log

import "fmt"

func Info(msg string) {
	fmt.Println("ℹ️  " + msg)
}

func Success(msg string) {
	fmt.Println("✅  " + msg)
}

func Error(msg string) {
	fmt.Println("❌  " + msg)
}