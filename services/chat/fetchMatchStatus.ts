import { supabase } from "../supabase";

export const fetchMatchStatus = async (matchId: string, userType: string) => {
  const { data, error } = await supabase
    .from("Matches")
    .select("status, student_rating, client_rating")
    .eq("id", matchId)
    .single();

  if (error) {
    console.error("Error fetching match status:", error);
    return null;
  }

  if (userType === "freelancer") {
    return {
      status: data.status,
      feedbackGiven: !(data.student_rating === null),
    };
  }
  if (userType === "client") {
    return {
      status: data.status,
      feedbackGiven: !(data.client_rating === null),
    };
  }
};
