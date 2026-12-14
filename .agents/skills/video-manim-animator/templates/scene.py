from manim import *

BONE = "#EEECE4"
INK = "#171916"
STONE = "#A5A69A"
LIMESTONE = "#D5D0C4"
TERRACOTTA = "#B65E40"
MOSS = "#64745D"
OCHRE = "#C3A66B"
SLATE = "#82969A"


class MainScene(Scene):
    def construct(self):
        self.camera.background_color = BONE

        arc = Arc(
            radius=1.6,
            start_angle=PI / 2,
            angle=PI / 2,
            color=INK,
            stroke_width=3,
        )
        title = Text(
            "Ideas, constructed.",
            color=INK,
            font_size=48,
        ).next_to(arc, RIGHT, buff=0.6)

        self.play(Create(arc), run_time=0.7, rate_func=smooth)
        self.play(Write(title), run_time=0.6, rate_func=smooth)
        self.wait(1.2)
        self.play(FadeOut(arc), FadeOut(title), run_time=0.4)
