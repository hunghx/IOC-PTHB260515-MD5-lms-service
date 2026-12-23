package com.lms.course.dto;

import com.lms.course.entity.CourseStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseRequest {
    private String code;
    private String name;
    private String description;
    private String thumbnailUrl;
    private String instructorName;
    private Double durationHours;
    private Integer totalSessions;
    private CourseStatus status;
}
