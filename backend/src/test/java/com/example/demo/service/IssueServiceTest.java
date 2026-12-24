package com.example.demo.service;

import com.example.demo.exception.ForbiddenOperationException;
import com.example.demo.model.Issue;
import com.example.demo.model.User;
import com.example.demo.repository.IssueRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.Test;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.testng.Assert.assertThrows;

public class IssueServiceTest {

    private final IssueRepository issues = mock(IssueRepository.class);
    private final UserRepository users = mock(UserRepository.class);
    private final IssueService service =
            new IssueService(issues, mock(RepositoryRepository.class), users);

    @AfterMethod
    public void clearContext() {
        SecurityContextHolder.clearContext();
    }

    private User loginAs(String username, String role, long id) {
        User user = new User(username, username + "@example.com", "x", role, username);
        user.setId(id);
        when(users.findByUsername(username)).thenReturn(Optional.of(user));
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(username, null, List.of()));
        return user;
    }

    private Issue existingIssue(User assignee) {
        Issue issue = new Issue();
        issue.setId(7L);
        issue.setTitle("Existing");
        issue.setAssignee(assignee);
        when(issues.findById(7L)).thenReturn(Optional.of(issue));
        return issue;
    }

    @Test
    public void developerCannotDeleteAnIssue() {
        User dev = loginAs("dev", "ROLE_DEVELOPER", 1L);
        existingIssue(dev);
        assertThrows(ForbiddenOperationException.class, () -> service.deleteIssue(7L));
    }

    @Test
    public void managerCanDeleteAnIssue() {
        User manager = loginAs("boss", "ROLE_MANAGER", 2L);
        Issue issue = existingIssue(manager);
        service.deleteIssue(7L);
        verify(issues).delete(issue);
    }
}
