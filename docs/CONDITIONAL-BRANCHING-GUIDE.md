# Enhanced Conditional Branching Guide

The React Flow Playground now supports customizable questions, multiple input types, and intelligent conditional branching based on user responses!

## 🎯 Key Features

### 1. **Customizable Questions**
- Add questions/prompts to Process and Decision nodes
- Questions are displayed instead of node labels in Preview Mode
- Perfect for creating interactive forms and questionnaires

### 2. **Multiple Input Types**
Choose from 4 input types for your nodes:
- **Text Input** - Free-form text entry
- **Radio Buttons** - Single choice selection
- **Checkboxes** - Multiple choice selection
- **Dropdown** - Select from dropdown menu

### 3. **Choice Management for Decision Nodes**
- Add/remove custom choices
- Edit choice labels
- Choices automatically create branching paths
- Each choice can lead to a different node

### 4. **Response Storage & Summary**
- All user responses are saved during the flow
- At completion, users see a summary of all their answers
- Perfect for forms, surveys, and assessments

## 📖 How to Use

### Creating a Simple Form Flow

#### Step 1: Create Start Node
1. Add a new node
2. Select it and set Type to "Start"
3. Set Label to "Welcome"

#### Step 2: Create a Process Node (Text Input)
1. Add another node
2. Keep Type as "Process"
3. Set Label to "Name Input"
4. Set Question to "What is your name?"
5. Set Input Type to "Text Input"
6. Connect Start node to this node

#### Step 3: Create a Decision Node (Radio Buttons)
1. Add another node
2. Set Type to "Decision"
3. Set Label to "Age Check"
4. Set Question to "Are you over 18?"
5. Set Input Type to "Radio Buttons"
6. In the Choices section, click "Add Choice" twice
7. Edit the choices to "Yes" and "No"
8. Connect the previous node to this node

#### Step 4: Create Branch Paths
1. Add two more Process nodes (one for each choice)
2. Connect the Decision node to both:
   - First connection → "Yes" path
   - Second connection → "No" path
3. The order matters! First edge goes to first choice, second edge to second choice

#### Step 5: Create End Node
1. Add final node
2. Set Type to "End"
3. Connect your Process nodes to the End node

### Testing Your Flow

1. Click **"Preview Mode"** button in sidebar
2. Walk through your flow:
   - Answer the text input question
   - Click "Next"
   - Select a radio button choice
   - Click "Next"
3. At the End node, see your **Response Summary**
4. Click "Start Over" to try again

## 🎨 Input Type Examples

### Text Input
```
Question: "What is your email address?"
Input Type: Text Input
→ User types: "user@example.com"
```

### Radio Buttons
```
Question: "What is your favorite color?"
Input Type: Radio Buttons
Choices:
  - Red
  - Blue
  - Green
→ User selects one option
```

### Checkboxes
```
Question: "Select all programming languages you know:"
Input Type: Checkboxes
Choices:
  - JavaScript
  - Python
  - Java
  - C++
→ User selects multiple options
```

### Dropdown (Select)
```
Question: "Select your country:"
Input Type: Dropdown
Choices:
  - United States
  - Canada
  - United Kingdom
  - Other
→ User picks from dropdown
```

## 🔀 Conditional Branching Logic

### How Decision Nodes Work

Decision nodes with choices create **intelligent branching**:

1. **Define Choices**: Add choices in the Node Inspector
2. **Create Edges**: Connect edges from the decision node
   - Edge 1 → Choice 1
   - Edge 2 → Choice 2
   - Edge 3 → Choice 3
3. **Preview Mode**: User selection determines which path to follow

### Example Flow Structure

```
[Start] 
   ↓
[Name Input (Text)]
   ↓
[Are you over 18? (Radio: Yes/No)]
   ↓             ↓
[Yes Path]    [No Path]
   ↓             ↓
[End]         [End]
```

## 💡 Pro Tips

### 1. **Clear Questions**
Write clear, concise questions that users can easily understand.

### 2. **Logical Choices**
For decision nodes, keep choices mutually exclusive (Yes/No, Option A/B/C).

### 3. **Connection Order**
When connecting decision node edges, the order matters:
- 1st edge = 1st choice
- 2nd edge = 2nd choice
- etc.

### 4. **Use Labels Wisely**
- **Label**: Short identifier for edit mode
- **Question**: Full question for preview mode

### 5. **Test Your Flow**
Always test in Preview Mode to ensure branching works as expected.

## 🎯 Use Cases

### 1. **Onboarding Forms**
- Collect user information
- Branch based on user type
- Customize experience

### 2. **Surveys & Questionnaires**
- Ask multiple questions
- Record all responses
- Show summary at end

### 3. **Decision Trees**
- Troubleshooting guides
- Product recommendations
- Process workflows

### 4. **Multi-Step Forms**
- Split long forms into steps
- Progress tracking
- Conditional sections

## 🔧 Technical Details

### Data Structure

Each node can have:
```typescript
{
  label: string;              // Node label
  type: NodeType;             // start | process | decision | end
  question?: string;          // Question to display
  inputType?: InputType;      // text | radio | checkbox | select
  choices?: Choice[];         // Array of choices for decision nodes
}
```

### Choice Structure
```typescript
{
  id: string;     // Unique identifier
  label: string;  // Display text
  value: string;  // Internal value
}
```

### Response Storage
```typescript
{
  nodeId: string;   // Node that asked the question
  question: string; // The question asked
  answer: string;   // User's answer
}
```

## 🚀 Next Steps

Now you can create powerful, interactive flows! Try building:
- A customer satisfaction survey
- A product recommendation quiz
- An onboarding workflow
- A troubleshooting guide

Happy flow building! 🎨✨

