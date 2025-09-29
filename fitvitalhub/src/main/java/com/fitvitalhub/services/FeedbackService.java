package com.fitvitalhub.services;

import com.fitvitalhub.entities.Feedback;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;

    public Feedback submitFeedback(Feedback feedback) {
        return feedbackRepository.save(feedback);
    }

    public Optional<Feedback> getFeedbackById(Long id) {
        return feedbackRepository.findById(id);
    }

    public List<Feedback> getFeedbackByUser(User user) {
        return feedbackRepository.findByUserOrderBySubmittedDateDesc(user);
    }

    public List<Feedback> getAllApprovedFeedback() {
        return feedbackRepository.findByIsApprovedOrderBySubmittedDateDesc(true);
    }

    public List<Feedback> getPendingFeedbackReviews() {
        return feedbackRepository.findByIsApprovedOrderBySubmittedDateDesc(false);
    }

    public List<Feedback> getHighRatedFeedback(int minRating) {
        return feedbackRepository.findByRatingGreaterThanEqualOrderBySubmittedDateDesc(minRating);
    }

    public Feedback updateFeedback(Feedback feedback) {
        return feedbackRepository.save(feedback);
    }

    public boolean approveFeedback(Long feedbackId) {
        Optional<Feedback> feedbackOpt = feedbackRepository.findById(feedbackId);

        if (feedbackOpt.isPresent()) {
            Feedback feedback = feedbackOpt.get();
            feedback.setApproved(true);
            feedbackRepository.save(feedback);
            return true;
        }

        return false;
    }

    public boolean rejectFeedback(Long feedbackId) {
        Optional<Feedback> feedbackOpt = feedbackRepository.findById(feedbackId);

        if (feedbackOpt.isPresent()) {
            Feedback feedback = feedbackOpt.get();
            feedback.setApproved(false);
            feedbackRepository.save(feedback);
            return true;
        }

        return false;
    }

    public boolean deleteFeedback(Long feedbackId) {
        Optional<Feedback> feedbackOpt = feedbackRepository.findById(feedbackId);

        if (feedbackOpt.isPresent()) {
            feedbackRepository.deleteById(feedbackId);
            return true;
        }

        return false;
    }
}
