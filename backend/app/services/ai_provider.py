

def generate_subtasks(title: str, description: str) -> list[dict]:
    """
    Mock AI provider.
    Later, we will replace this implementation with Amazon Bedrock.
    """

    return [
        {
            "title": f"Analyze requirements for {title}",
            "description": "Review the requirements and identify implementation steps.",
            "priority": "high",
            "estimated_hours": 2.0,
        },
        {
            "title": f"Design solution for {title}",
            "description": "Define the technical approach, components and data flow.",
            "priority": "high",
            "estimated_hours": 3.0,
        },
        {
            "title": f"Implement {title}",
            "description": f"Implement the required functionality. Context: {description}",
            "priority": "high",
            "estimated_hours": 5.0,
        },
        {
            "title": f"Test {title}",
            "description": "Perform functional testing and fix identified issues.",
            "priority": "medium",
            "estimated_hours": 2.0,
        },
    ]
