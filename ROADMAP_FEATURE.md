# RoadmapGenerator Feature

## Overview
A new interactive page that allows students to generate personalized AI career roadmaps based on their skills, goals, and experience level.

## Files Created

### 1. RoadmapGenerator.jsx
**Location:** `src/pages/RoadmapGenerator.jsx`

**Features:**
- Form with 4 input fields (skills, target role, experience level, interests)
- Dynamic dropdown menus for role and experience selection
- Generate button with loading state
- Result section that displays a 3-phase roadmap
- Smooth animations and transitions

**State Management:**
- `formData` - stores user input
- `roadmap` - stores generated roadmap data
- `isGenerating` - loading state for button

### 2. RoadmapGenerator.css
**Location:** `src/styles/RoadmapGenerator.css`

**Styling Features:**
- Gradient background (purple theme)
- Two-column responsive layout
- Form with modern input styling
- Animated phase cards
- Loading spinner animation
- Mobile-responsive design

## Integration

### Updated Files:

1. **Navbar.jsx**
   - Added "Roadmap" link between Home and Login

2. **App.jsx**
   - Imported RoadmapGenerator component
   - Added route: `/roadmap`

## How to Use

1. Navigate to `/roadmap` or click "Roadmap" in the navbar
2. Fill in the form:
   - Enter current skills (comma-separated)
   - Select target role from dropdown
   - Choose experience level
   - Describe interests and goals
3. Click "Generate Roadmap ✨"
4. View the AI-generated 3-phase learning path

## Component Structure

```
RoadmapGenerator
├── Header (title + description)
├── Form Section
│   ├── Skills Input
│   ├── Target Role Dropdown
│   ├── Experience Level Dropdown
│   ├── Interests Textarea
│   └── Generate Button
└── Result Section
    ├── Empty State (initial)
    └── Roadmap Display (after generation)
        └── Phase Cards (3 phases)
```

## Design Features

- **Colors:** Purple gradient background (#667eea to #764ba2)
- **Animations:** Fade in, slide in, and hover effects
- **Responsive:** Mobile-friendly grid layout
- **Interactive:** Form validation and loading states
- **Clean:** Modern card-based design

## Future Enhancements

- Connect to real AI API for roadmap generation
- Save roadmaps to user profile
- Export roadmap as PDF
- Add more role options
- Include resource recommendations
- Progress tracking integration

---

**Route:** `/roadmap`
**Navigation:** Navbar → Roadmap
