# Choice-Based Navigation Guide

## 🎯 Overview

Each choice in a decision node can now be **explicitly assigned to a target node**. When a user selects that choice in Preview Mode, they'll be automatically routed to the assigned node.

## 🚀 How It Works

### Step-by-Step Example

Let's create a color preference flow:

#### 1. Create Your Nodes

```
[Start] → [Decision: Favorite Color] → [Red Path] → [End]
                                     → [Blue Path] → [End]
                                     → [Green Path] → [End]
```

**Create these nodes:**
- Start node (Label: "Welcome")
- Decision node (Label: "Color Choice", Question: "What's your favorite color?")
- Process node (Label: "Red Path", Question: "You chose red!")
- Process node (Label: "Blue Path", Question: "You chose blue!")
- Process node (Label: "Green Path", Question: "You chose green!")
- End node

#### 2. Configure the Decision Node

Select the Decision node and in the Node Inspector:

1. **Set Question**: "What's your favorite color?"
2. **Set Input Type**: Radio Buttons
3. **Add Choices**:
   - Click "Add Choice" 3 times
   - Edit the labels:
     - Choice 1: "Red"
     - Choice 2: "Blue"
     - Choice 3: "Green"

#### 3. Assign Target Nodes to Each Choice

For each choice, use the **"Goes to:"** dropdown:

- **Red** → Select "Red Path (process)"
- **Blue** → Select "Blue Path (process)"
- **Green** → Select "Green Path (process)"

You'll see a success toast: `"Red" → "Red Path"` when assigned! ✅

#### 4. Connect the Rest of the Flow

- Connect Start → Color Choice
- Connect each Path node → End

**Note:** You don't need to connect the Decision node to the Path nodes manually - the choice assignments handle the routing!

#### 5. Test in Preview Mode

1. Click "Preview Mode"
2. Select "Red" → You go to Red Path
3. Click "Back" and try "Blue" → You go to Blue Path
4. Click "Back" and try "Green" → You go to Green Path

## 💡 Key Features

### Explicit Routing
- **Clear**: See exactly where each choice leads
- **Visual**: Dropdown shows all available nodes
- **Flexible**: Change routing anytime without rewiring edges

### Smart Selection
The dropdown shows:
- ✅ All process, decision, and end nodes
- ✅ Node label and type for easy identification
- ❌ Current node excluded (can't route to self)
- ❌ Start nodes excluded (can't go back to start)

### Fallback Support
If a choice doesn't have a target node assigned, the system falls back to edge-based navigation (first choice → first edge, etc.)

## 🎨 Use Cases

### 1. Quiz with Multiple Outcomes
```
Question: "How do you learn best?"
Choices:
  - "Visual" → Visual Learning Tips
  - "Auditory" → Audio Learning Tips
  - "Kinesthetic" → Hands-on Learning Tips
```

### 2. Product Recommendation
```
Question: "What's your budget?"
Choices:
  - "Under $50" → Budget Options
  - "$50-$100" → Mid-Range Options
  - "Over $100" → Premium Options
```

### 3. Troubleshooting Tree
```
Question: "Is the device powered on?"
Choices:
  - "Yes" → Check Connection
  - "No" → Power Troubleshooting
```

## 🔧 Technical Details

### Choice Structure
Each choice now includes:
```typescript
{
  id: string;           // Unique identifier
  label: string;        // Display text
  value: string;        // Internal value
  targetNodeId: string; // ID of the node to navigate to
}
```

### Navigation Logic
In Preview Mode:
1. User selects a choice
2. System finds the choice object
3. Reads `targetNodeId` from the choice
4. Navigates directly to that node
5. Saves the response for the summary

## 🎯 Pro Tips

### 1. **Use Descriptive Labels**
Make node labels clear so they're easy to find in the dropdown:
- ✅ "Age 18+ Path"
- ❌ "Node 1"

### 2. **Plan Your Flow First**
Create all your target nodes before assigning choices - it's easier to see all options at once!

### 3. **Visual Connections Are Optional**
You don't need to draw edges from the decision node to target nodes - the choice assignment handles routing. But you can still draw them for visual clarity in edit mode!

### 4. **Test Each Path**
Use Preview Mode and test each choice to ensure routing works as expected.

### 5. **Update Anytime**
You can change where choices route to at any time - just update the dropdown!

## ✨ Example Flow

**Onboarding Flow:**
```
[Start] 
  ↓
[What's your role?]
  - "Developer" → Developer Onboarding
  - "Designer" → Designer Onboarding
  - "Manager" → Manager Onboarding
  ↓               ↓               ↓
[Dev Tools]   [Design Tools]  [Team Tools]
  ↓               ↓               ↓
[End - See Summary]
```

When a user selects "Developer", they automatically go to the Developer Onboarding node, skip the other paths, and continue their customized journey!

## 🚀 Happy Flow Building!

Now you can create sophisticated, branching flows with crystal-clear routing. No more guessing which edge goes where - every choice has an explicit destination! 🎯✨

