package com.example.demo.service;

import com.example.demo.dto.IssueRequest;
import com.example.demo.exception.ForbiddenOperationException;
import com.example.demo.exception.NotFoundException;
import com.example.demo.model.Issue;
import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.IssueRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class IssueService {

    private final IssueRepository issueRepository;
    private final RepositoryRepository repositoryRepository;
    private final UserRepository userRepository;

    private User currentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    private static boolean isPrivileged(User user) {
        return "ROLE_ADMIN".equals(user.getRole()) || "ROLE_MANAGER".equals(user.getRole());
    }

    private Issue findIssue(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Issue not found with id: " + id));
    }

    public List<Issue> getAllIssues() {
        return issueRepository.findAll();
    }

    public Issue createIssue(IssueRequest request) {
        User me = currentUser();
        Issue issue = new Issue();
        issue.setTitle(request.getTitle().trim());
        issue.setStatus(request.getStatus() == null ? "OPEN" : request.getStatus());
        issue.setPriority(request.getPriority() == null ? "MEDIUM" : request.getPriority());

        if (request.getRepositoryId() != null) {
            Repository repository = repositoryRepository.findById(request.getRepositoryId())
                    .orElseThrow(() -> new NotFoundException(
                            "Repository not found with id: " + request.getRepositoryId()));
            issue.setRepository(repository);
        }

        User assignee = me;
        if (isPrivileged(me) && request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new NotFoundException(
                            "User not found with id: " + request.getAssigneeId()));
        }
        issue.setAssignee(assignee);
        return issueRepository.save(issue);
    }

    public Issue updateIssue(Long id, IssueRequest request) {
        Issue issue = findIssue(id);
        User me = currentUser();
        boolean isAssignee = issue.getAssignee() != null
                && issue.getAssignee().getId().equals(me.getId());
        if (!isPrivileged(me) && !isAssignee) {
            throw new ForbiddenOperationException("You can only update issues assigned to you");
        }
        issue.setTitle(request.getTitle().trim());
        if (request.getStatus() != null) {
            issue.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            issue.setPriority(request.getPriority());
        }
        return issueRepository.save(issue);
    }

    public void deleteIssue(Long id) {
        Issue issue = findIssue(id);
        if (!isPrivileged(currentUser())) {
            throw new ForbiddenOperationException("Only managers and admins can delete issues");
        }
        issueRepository.delete(issue);
    }
}
