package com.example.tst.Models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Lesson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long lessonId;

    private String lessonTitle;

    @Column(columnDefinition = "TEXT")
    private String lessonContent;

    private Integer lessonOrder;

    @ManyToOne
    @JoinColumn(name = "topic_id")
    @JsonBackReference
    private Topic topic;

    @OneToOne(mappedBy = "lesson", cascade = CascadeType.ALL)
    @JsonManagedReference
    private Quiz quiz;
}
