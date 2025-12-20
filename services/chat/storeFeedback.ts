import { supabase } from "../supabase";

export const storeFeedback = async (
  matchId: string,
  userType: string,
  feedback: string,
  rating: number
) => {
  if (userType === "freelancer") {
    const { data, error } = await supabase
      .from("Matches")
      .update({ student_feedback: feedback, student_rating: rating })
      .eq("id", matchId);

    if (error) {
      console.error(
        `Error storing freelancer feedback for match ${matchId}:`,
        error
      );
    }
  } else if (userType === "client") {
    const { data, error } = await supabase
      .from("Matches")
      .update({ client_feedback: feedback, client_rating: rating })
      .eq("id", matchId);

    if (error) {
      console.error(
        `Error storing client feedback for match ${matchId}:`,
        error
      );
    }
  }
};
