package com.lms.course.service.impl;

import com.lms.course.dto.CourseRequest;
import com.lms.course.dto.CourseResponse;
import com.lms.course.entity.Course;
import com.lms.course.entity.CourseStatus;
import com.lms.course.exception.DuplicateResourceException;
import com.lms.course.exception.ResourceNotFoundException;
import com.lms.course.repository.CourseRepository;
import com.lms.course.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> getAllCourses(CourseStatus status) {
        List<Course> courses = (status != null)
                ? courseRepository.findAllByStatus(status)
                : courseRepository.findAll();
        return courses.stream()
                .map(CourseResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long id) {
        Course course = findCourseOrThrow(id);
        return CourseResponse.fromEntity(course);
    }

    @Override
    public CourseResponse createCourse(CourseRequest request) {
        if (request.getCode() != null && courseRepository.existsByCode(request.getCode())) {
            throw new DuplicateResourceException("Course already exists with code: " + request.getCode());
        }

        Course course = Course.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .thumbnailUrl(request.getThumbnailUrl())
                .instructorName(request.getInstructorName())
                .durationHours(request.getDurationHours())
                .totalSessions(request.getTotalSessions())
                .status(request.getStatus() != null ? request.getStatus() : CourseStatus.VISIBLE)
                .build();

        return CourseResponse.fromEntity(courseRepository.save(course));
    }

    @Override
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = findCourseOrThrow(id);

        if (request.getCode() != null && courseRepository.existsByCodeAndIdNot(request.getCode(), id)) {
            throw new DuplicateResourceException("Course already exists with code: " + request.getCode());
        }

        course.setCode(request.getCode());
        course.setName(request.getName());
        course.setDescription(request.getDescription());
        course.setThumbnailUrl(request.getThumbnailUrl());
        course.setInstructorName(request.getInstructorName());
        course.setDurationHours(request.getDurationHours());
        course.setTotalSessions(request.getTotalSessions());
        if (request.getStatus() != null) {
            course.setStatus(request.getStatus());
        }

        return CourseResponse.fromEntity(courseRepository.save(course));
    }

    @Override
    public void deleteCourse(Long id) {
        Course course = findCourseOrThrow(id);
        courseRepository.delete(course);
    }

    private Course findCourseOrThrow(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }
}
