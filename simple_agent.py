import datetime

class WelcomeAgent:
    def __init__(self):
        self.messages = {
            0: "Happy Monday! Let's start the week with great energy!",
            1: "Happy Tuesday! Keep up the momentum!",
            2: "Happy Wednesday! We are halfway through the week!",
            3: "Happy Thursday! The weekend is just around the corner!",
            4: "Happy Friday! Have a wonderful start to your weekend!",
            5: "Happy Saturday! Enjoy your weekend and relax!",
            6: "Happy Sunday! Rest well and prepare for the week ahead!"
        }

    def greet(self):
        day_of_week = datetime.datetime.now().weekday()
        return self.messages.get(day_of_week, "Welcome! Have a great day!")

if __name__ == "__main__":
    agent = WelcomeAgent()
    print(agent.greet())
