package com.example.demo.config;

import com.example.demo.model.CommitActivity;
import com.example.demo.model.Issue;
import com.example.demo.model.PullRequest;
import com.example.demo.model.Repository;
import com.example.demo.model.User;
import com.example.demo.repository.CommitActivityRepository;
import com.example.demo.repository.IssueRepository;
import com.example.demo.repository.PullRequestRepository;
import com.example.demo.repository.RepositoryRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.UUID;

// Fills the in-memory H2 database of a hosted demo with a small, clearly labelled sample team.
// Active only with SPRING_PROFILES_ACTIVE=demo. The data is a sample, not real contributors.
@Slf4j
@Component
@Profile("demo")
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RepositoryRepository repositoryRepository;
    private final CommitActivityRepository commitRepository;
    private final PullRequestRepository pullRequestRepository;
    private final IssueRepository issueRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${devpulse.demo.password:demo-devpulse}")
    private String demoPassword;

    @Override
    public void run(String... args) {
        // The admin password is random on purpose: nobody can log in as admin on the demo.
        User admin = user("admin", "admin@demo.devpulse", UUID.randomUUID().toString(),
                "ROLE_ADMIN", "Demo Admin");
        User manager = user("demo.manager", "manager@demo.devpulse", demoPassword,
                "ROLE_MANAGER", "Demo Manager");
        User dev = user("demo.dev", "dev@demo.devpulse", demoPassword,
                "ROLE_DEVELOPER", "Demo Developer");
        User asha = user("asha.k", "asha@demo.devpulse", demoPassword,
                "ROLE_DEVELOPER", "Asha K (sample)");
        User ravi = user("ravi.m", "ravi@demo.devpulse", demoPassword,
                "ROLE_DEVELOPER", "Ravi M (sample)");

        Repository legal = repo("LegalGPT", "https://github.com/Rishikanth-S007/LegalGPT", manager);
        Repository devpulse = repo("DevPulse", "https://github.com/Rishikanth-S007/DevPulse", manager);
        Repository codesync = repo("CodeSync", "https://github.com/Rishikanth-S007/CodeSync", manager);
        Repository dispute = repo("DisputeGuardAI", "https://github.com/Rishikanth-S007/DisputeGuardAI", manager);
        Repository attendance = repo("Attendance", "https://github.com/Rishikanth-S007/Attendance", manager);
        Repository hindsight = repo("Hindsight-Prj", "https://github.com/Rishikanth-S007/Hindsight-Prj", manager);

        commit(legal, "Route Devanagari queries through translation before retrieval", dev, 1, "VERIFIED");
        commit(legal, "Add Gemini layer with template fallback on 503 and rate limits", dev, 2, "VERIFIED");
        commit(legal, "Correct NDPS s.37 bail wording to commercial quantity only", asha, 3, "VERIFIED");
        commit(legal, "Rebuild kb.json after audit wording fixes", dev, 3, "VERIFIED");
        commit(devpulse, "Hash JWT secret to a 512-bit key and fail fast when it is short", dev, 1, "PENDING");
        commit(devpulse, "Stop serialising password hashes in user responses", dev, 1, "PENDING");
        commit(devpulse, "Lock self-registration to the developer role", asha, 2, "VERIFIED");
        commit(codesync, "Debounce editor change events before broadcasting", ravi, 4, "VERIFIED");
        commit(codesync, "Reconnect the socket with backoff after a drop", ravi, 5, "PENDING");
        commit(dispute, "Cap uploaded evidence files at 10 MB", asha, 6, "VERIFIED");
        commit(attendance, "Fix off-by-one in the monthly attendance percentage", ravi, 7, "REJECTED");
        commit(attendance, "Export a month of records as CSV", asha, 8, "VERIFIED");
        commit(hindsight, "Cache the embedding model between requests", dev, 9, "VERIFIED");
        commit(hindsight, "Add a health endpoint for the host platform", dev, 10, "PENDING");

        pullRequest(devpulse, "Env-driven config and CORS origins",
                "Moves the datasource, JWT secret and allowed origins to environment variables.",
                dev, "OPEN", 1);
        pullRequest(legal, "Hindi routing through translation",
                "Translate Devanagari queries to English before retrieval so Hindi inputs match the knowledge base.",
                dev, "OPEN", 2);
        pullRequest(codesync, "Reconnect with backoff",
                "Retries the socket connection with exponential backoff instead of failing silently.",
                ravi, "OPEN", 3);
        pullRequest(dispute, "Evidence size limit",
                "Rejects uploads over 10 MB with a readable error.",
                asha, "MERGED", 6);
        pullRequest(attendance, "CSV export",
                "Adds a CSV download for one month of attendance.",
                asha, "MERGED", 8);
        pullRequest(attendance, "Rewrite percentage calculation",
                "Replaces the percentage helper. Closed because the off-by-one was fixed in a smaller change.",
                ravi, "REJECTED", 7);

        issue(devpulse, "Productivity score is not normalised across contributors", "HIGH", "OPEN", dev);
        issue(devpulse, "Repository list is not paginated", "MEDIUM", "OPEN", asha);
        issue(legal, "Add reviewed Hindi templates for the 38 answer groups", "MEDIUM", "OPEN", dev);
        issue(codesync, "Cursor positions drift after a remote paste", "HIGH", "OPEN", ravi);
        issue(dispute, "Evidence upload shows no progress indicator", "LOW", "CLOSED", asha);
        issue(attendance, "Percentage is wrong in months with a holiday on the 1st", "HIGH", "CLOSED", ravi);

        log.info("Demo data seeded: 5 users, 6 repositories, 14 commits, 6 pull requests, 6 issues.");
    }

    private User user(String username, String email, String rawPassword, String role, String fullName) {
        return userRepository.save(new User(username, email, passwordEncoder.encode(rawPassword), role, fullName));
    }

    private Repository repo(String name, String url, User owner) {
        Repository r = new Repository();
        r.setRepoName(name);
        r.setPlatform("GITHUB");
        r.setOwner("Rishikanth-S007");
        r.setRepoUrl(url);
        r.setUser(owner);
        return repositoryRepository.save(r);
    }

    private void commit(Repository repository, String message, User author, int daysAgo, String status) {
        CommitActivity c = new CommitActivity();
        c.setRepository(repository);
        c.setMessage(message);
        c.setAuthor(author.getUsername());
        c.setCommitDate(LocalDateTime.now().minusDays(daysAgo).minusHours(daysAgo * 3L % 11));
        c.setStatus(status);
        commitRepository.save(c);
    }

    private void pullRequest(Repository repository, String title, String description,
                             User author, String status, int daysAgo) {
        PullRequest pr = new PullRequest();
        pr.setRepository(repository);
        pr.setTitle(title);
        pr.setDescription(description);
        pr.setCreatedBy(author);
        pr.setStatus(status);
        pr.setCreatedAt(LocalDateTime.now().minusDays(daysAgo));
        if ("MERGED".equals(status)) {
            pr.setMergedAt(LocalDateTime.now().minusDays(Math.max(0, daysAgo - 1)));
        }
        pullRequestRepository.save(pr);
    }

    private void issue(Repository repository, String title, String priority, String status, User assignee) {
        Issue i = new Issue();
        i.setRepository(repository);
        i.setTitle(title);
        i.setPriority(priority);
        i.setStatus(status);
        i.setAssignee(assignee);
        issueRepository.save(i);
    }
}
