package com.example.tst.Models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long quizId;

    private String question;

    private String answerA;
    private String answerB;
    private String answerC;

    @Column(length = 1)
    private String correctAnswer;

    @OneToOne
    @JoinColumn(name = "lesson_id")
    @JsonBackReference
    private Lesson lesson;
}
