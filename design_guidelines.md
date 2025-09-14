# Design Guidelines for Educational Chatbot Platform

## Design Approach
**Selected Approach**: Design System (Material Design-inspired)
**Justification**: This is a utility-focused educational tool where usability, accessibility, and trust are paramount. Teachers need an efficient, professional interface that feels familiar and reduces cognitive load.

## Core Design Elements

### Color Palette
**Light Mode:**
- Primary: 213 94% 68% (Professional blue for education sector)
- Secondary: 213 24% 15% (Dark blue-gray for text)
- Background: 0 0% 98% (Warm white)
- Surface: 0 0% 100% (Pure white for chat bubbles)
- Success: 142 71% 45% (For positive feedback)
- Warning: 38 92% 50% (For alerts/confirmations)

**Dark Mode:**
- Primary: 213 94% 75% (Lighter blue for contrast)
- Secondary: 213 20% 85% (Light gray for text)
- Background: 213 24% 8% (Dark blue-black)
- Surface: 213 20% 12% (Elevated surfaces)

### Typography
- **Primary Font**: Inter (Google Fonts) - Clean, readable for UI elements
- **Secondary Font**: Source Sans Pro (Google Fonts) - For longer text content
- **Hierarchy**: 
  - Headers: Inter 600 (semibold)
  - Body: Source Sans Pro 400 (regular)
  - Chat messages: Source Sans Pro 400/500

### Layout System
**Spacing Units**: Tailwind units of 2, 4, 6, 8, and 12
- Tight spacing (p-2, m-2) for buttons and small elements
- Medium spacing (p-4, m-4) for cards and sections
- Large spacing (p-8, m-8) for major layout separations

### Component Library

**Chat Interface:**
- Clean chat bubbles with subtle shadows
- User messages: Right-aligned with primary color background
- Bot messages: Left-aligned with surface color and subtle border
- Typing indicators with animated dots

**Forms:**
- Rounded input fields (border-radius: 8px)
- Clear labels with proper contrast
- GDPR consent form with checkbox and clear privacy statement
- Multi-step forms with progress indicators

**Navigation:**
- Fixed header with platform title and user status
- Breadcrumb navigation for chat flow context
- Clear "Start Over" and "Help" options

**Buttons:**
- Primary: Solid buttons with primary color
- Secondary: Outline buttons with transparent backgrounds and blurred backdrop when over images
- Subtle hover states with color transitions

**Data Display:**
- Knowledge cards for displaying shared experiences
- Category tags for the four areas (Atención a la Diversidad, Metodología, Convivencia, Evaluación)
- Grade level indicators (1º, 2º, 3º Primaria)
- Subject area badges for LOMLOE areas

### Key Features
- **Welcome Flow**: Professional greeting with clear value proposition
- **GDPR Compliance**: Transparent data protection form
- **Choice Architecture**: Clear binary choices (Share vs. Learn)
- **Optional Details**: Non-intrusive grade/subject selection
- **Knowledge Base**: Searchable repository of teacher experiences
- **Fallback Support**: External knowledge integration when internal knowledge is insufficient

### Accessibility
- High contrast ratios (4.5:1 minimum)
- Consistent dark mode across all components including form inputs
- Screen reader friendly with proper ARIA labels
- Keyboard navigation support
- Clear visual hierarchy and focus indicators

### Images
**No large hero image required** - This is a utility-focused chat application where the conversation interface should be immediately visible and accessible. Any imagery should be minimal icons or illustrations that support the educational context without distraction.