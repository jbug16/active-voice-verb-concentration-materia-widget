from scoring.module import ScoreModule


class ConcentrationScoreModule(ScoreModule):
    """Award full credit when the player completes the widget."""

    def check_answer(self, log):
        # This widget reports a single completion score, not question answers.
        return 0

    def calculate_score(self):
        # Completion is confirmed by the widget-end log (or the play record in
        # score previews). Never use the client-submitted number as the grade.
        self.calculated_percent = (
            100.0 if self.finished or self.play.is_complete else 0.0
        )
