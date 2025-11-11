# Multi-Component Conditional Branching Guide

## Overview

Nodes can now have multiple input components (text inputs, radio buttons, checkboxes, dropdowns) with conditional branching based on their values!

## Features

### Multiple Components Per Node
- Add multiple input fields to a single node
- Each component has its own variable name and label
- Mix different component types (text, radio, checkbox, select)

### Conditional Branching
- Create complex routing logic based on user responses
- Support for multiple conditions with AND/OR logic
- Available operators: equals (=), not equals (!=), contains, is one of (in)

### Auto-Generated Variable Names
- Variable names are automatically generated from labels
- Example: "What's your name?" → `whatsYourName`
- Can be edited for custom naming

## How to Use

### Step 1: Enable Multi-Component Mode

1. Create or select a Process or Decision node
2. In the Node Inspector, click the toggle button to switch to **"📊 Multi-Component Mode"**

### Step 2: Add Components

1. Click **"Add Component"** button
2. For each component, configure:
   - **Type**: Text Input, Radio Buttons, Checkboxes, or Dropdown
   - **Variable Name**: Auto-generated (editable) - this is how you'll reference the value
   - **Label/Question**: The question shown to users
   - **Choices**: (for non-text types) Add options users can select

### Step 3: Add Conditional Branches

1. Click **"Add Branch"** button
2. For each branch, configure:
   - **Add Condition(s)**: Click "Add Condition" to add rules
     - Select the variable name to check
     - Choose an operator (=, !=, contains, in)
     - Enter the value to compare against
   - **Logic**: Choose AND (all conditions must match) or OR (any condition can match)
   - **Then go to**: Select the target node

### Step 4: Test in Preview Mode

1. Click **"Preview Mode"** 
2. Fill in the components
3. Click **"Next"** - the system will evaluate your conditions and route accordingly
4. View your responses and variable values in the summary

## Example Use Case

**Scenario**: Route users based on name and favorite color

### Node Setup

**Components:**
1. Text Input
   - Variable Name: `userName`
   - Label: "What's your name?"

2. Radio Buttons
   - Variable Name: `favoriteColor`
   - Label: "What's your favorite color?"
   - Choices: Red, Blue, Yellow

**Conditional Branches:**

1. **Branch 1** - VIP Path
   - Condition 1: `userName` = `Jim`
   - Logic: AND
   - Condition 2: `favoriteColor` = `Red`
   - **Then go to**: Node "VIP Welcome"

2. **Branch 2** - Yellow Lovers Path
   - Condition: `favoriteColor` = `Yellow`
   - **Then go to**: Node "Yellow Fans"

3. **Branch 3** - Default Path
   - No conditions (or a catch-all)
   - **Then go to**: Node "General Welcome"

### Routing Logic

- User enters "Jim" and selects "Red" → Goes to "VIP Welcome" ✓
- User enters "Alice" and selects "Yellow" → Goes to "Yellow Fans" ✓
- User enters "Bob" and selects "Blue" → Goes to "General Welcome" ✓

## Advanced Features

### Multiple Values (Checkboxes)

When using checkboxes, values are stored as arrays. You can use the "in" operator to check if any selected value matches.

### Session Variables

All variable values are preserved throughout the session, so you can reference values from earlier nodes in later conditional branches.

### Backward Compatibility

The system maintains full backward compatibility with the legacy single-input system:
- Existing flows continue to work without changes
- Toggle back to "📝 Legacy Mode" to use the old system
- Both systems can coexist in the same flow

## Tips

- Use descriptive variable names for clarity
- Test your conditional branches in Preview Mode
- Branches are evaluated in order - put more specific conditions first
- Use the summary view to see all variable values at the end of the flow

## Troubleshooting

**Components not showing in Preview Mode?**
- Make sure you're in Multi-Component Mode (not Legacy Mode)
- Verify the node is a Process or Decision type

**Conditions not routing correctly?**
- Check that variable names match exactly (case-sensitive)
- Verify the target node is connected or selected
- Test each condition individually

**Duplicate variable name warning?**
- Each component in a node must have a unique variable name
- Edit the variable name to make it unique

