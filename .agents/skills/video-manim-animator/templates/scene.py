
from manim import *


class MainScene(Scene):
    def construct(self):
        # Scene background
        self.camera.background_color = "#101010"

        # Add visual elements here
        title = Text(
            "Example Scene",
            font_size=48
        )

        # Animate
        self.play(Write(title))
        self.wait(2)

        # Clean up
        self.play(FadeOut(title))
