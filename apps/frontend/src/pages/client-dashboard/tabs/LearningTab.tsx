import React from 'react';
import { useLearningTab } from './hooks/useLearningTab';
import { CertificateProgressBar } from './components/learning/CertificateProgressBar';
import { CoursePlayer } from './components/learning/CoursePlayer';
import { CourseFilters } from './components/learning/CourseFilters';
import { CourseGrid } from './components/learning/CourseGrid';

export const LearningTab = () => {
  const {
    completing,
    selectedCourse,
    activePlayer,
    setActivePlayer,
    tab,
    setTab,
    selectedFormat,
    setSelectedFormat,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    availableFormats,
    availableCategories,
    inProgressCount,
    completedCount,
    filteredAndSortedCourses,
    activeFiltersCount,
    allLearningCourses,
    targetHours,
    accumulatedHours,
    handleResetFilters,
    handleCompleteCourse,
    handleSelectCourse,
  } = useLearningTab();

  return (
    <div className="space-y-8">
      {/* Certificate Progress Bar */}
      <CertificateProgressBar 
        accumulatedHours={accumulatedHours} 
        targetHours={targetHours} 
      />

      {selectedCourse ? (
        /* Video Player View */
        <CoursePlayer
          course={selectedCourse}
          onBack={() => handleSelectCourse(null)}
          activePlayer={activePlayer}
          setActivePlayer={setActivePlayer}
          completing={completing}
          onComplete={handleCompleteCourse}
        />
      ) : (
        /* Library View with Search & Multi-Filters */
        <div className="space-y-6">
          <CourseFilters
            tab={tab}
            setTab={setTab}
            allCoursesCount={allLearningCourses.length}
            inProgressCount={inProgressCount}
            completedCount={completedCount}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            availableFormats={availableFormats}
            selectedFormat={selectedFormat}
            setSelectedFormat={setSelectedFormat}
            availableCategories={availableCategories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />

          <CourseGrid
            courses={filteredAndSortedCourses}
            allCoursesCount={allLearningCourses.length}
            activeFiltersCount={activeFiltersCount}
            onResetFilters={handleResetFilters}
            onSelectCourse={handleSelectCourse}
          />
        </div>
      )}
    </div>
  );
};
