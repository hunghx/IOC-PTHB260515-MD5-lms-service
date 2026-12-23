package com.lms.course.service;

import com.lms.course.dto.CourseRequest;
import com.lms.course.dto.CourseResponse;
import com.lms.course.entity.CourseStatus;

import java.util.List;

public interface CourseService {

    List<CourseResponse> getAllCourses(CourseStatus status);

    CourseResponse getCourseById(Long id);

    CourseResponse createCourse(CourseRequest request);

    CourseResponse updateCourse(Long id, CourseRequest request);

    void deleteCourse(Long id);
}
